// jet.js — the jet (v11.512; the person, 2 Jan 2027: "Jet propulsion could feel better")
//
// To v11.511 a jet was a clock: while the sprint was held a push came every half second, each like the last, spread over 0.18 s on top of a steady swim at the full pace, and the
// body was drawn by a second clock of its own (player.pulse, falling at 2 a second). So the first squeeze was no stronger than the tenth, the speed hummed between 6.6 and 9.2 m/s
// under a lid it was always pressed against, there was no glide to speak of, and nothing was seen to leave. Now there is one thing, the mantle, and how full it is (m, 1 to
// JET.lo) is both: what goes out of it in a step is the push, and the cups stand where it says (creatures_spec.js). A squid that is frightened throws the whole of a full mantle
// at once and is at its best speed in a sixth of a second; then it glides on that, the key held or not, and held it keeps the pace with strokes of half a mantle, one each two thirds of a second.
//   the throw     the first of a run is all there is in it, down to JET.lo; the ones after it JET.cut of a mantle each. It goes out evenly over JET.sq, from the first step at its full force and never at more: nothing the body carries is flung by it
//   the fill      JET.fill a second. The first throw waits for JET.at[0] of a mantle, so that the key is never late; the rest for JET.at[1]
//   the glide     between throws the body only slows, by JET.glide a second of what it goes at; across its length the water holds it, JET.side × as hard as it did, so it turns as it did, and JET.carve of what it goes sideways at is
//                 turned along it by its fins: it comes out of a turn with most of its speed
//                 With the key let go it glides on, down to what its fins would keep or, with nothing asked of it, by JET.still a second down to JET.slow; s ends it (jetGlides). To v11.511 a tap was
//                 over in a tenth of a second: 3.2 m/s and 1.9 m of way for an arrow at rest, where it is 9.5 and 5.6
//   the lid       JET.top of its pace, which a throw reaches from a swim
//   the push      JET.push × the pace a jet held kept before (its swim and 0.4 of the old squeeze, derive's jetImp), m/s for a whole mantle
// A tap is one whole throw, if the mantle is JET.full or more (else half of one: tapping is no faster than holding), kept JET.ask s if it is not ready for it. What each throws goes back as water (JETW): the drift in it is carried off (physics.js FLOW) and the
// silt under it. Every jetter in a chase has the same mantle (jetPace), its pace the same over a stroke. Off in the effects list (`new jet`), the jet of v11.511.
const JET={lo:0.1,sq:0.2,cut:0.5,fill:0.9,rest:1,side:1.25,carve:0.4,rev:0.95,at:[0.4,0.55],full:0.75,ask:0.3,push:1.6,glide:0.8,still:2.2,slow:1.2,top:1.75,share:0.6, // share: how much of the push goes with what slows an animal (blood, arms on it, the debt): as the swim under the old jet did
  out:0.6, // the cups are all out at this much of a mantle: the rest of it is in the girth
  lag:0.02, // s from a cup's closing to the next one's, head to tail
  cam:0.055,camBack:3.2, // the camera is left this many metres more behind per m/s a throw gives, and is back at this rate (1/s)
  ai:1.1,aiTop:1.3, // a creature's: its pace's share a whole mantle gives, and the most a throw takes it to
  water:{n:4,u:0.75,v:2.2,a:0.42,grow:1.1,drag:2.4,life:0.9}}; // the thrown water: how many are kept; its speed as a share of the push and at least; its width for a body of 1 m and how it widens (m/s); how it slows and how long it lasts
class Mantle{constructor(){this.m=1;this.from=1;this.to=0;this.on=false;this.sq=false;this.gl=false;this.n=0;this.T=0;this.ask=0;this.lag=0;this.g=1;this.back=0;this.i=0;this.h=new Float32Array(16).fill(1);}} // on: wanted at the last step; n: the throws of this run; T: s in this throw; gl: gliding on one; g: a creature's pace now as a share of its mean; back: how far the camera is behind for it (m); h: m at the last steps, for the cups
function mantleReset(M){M.m=1;M.on=M.sq=M.gl=false;M.n=0;M.T=M.ask=M.back=0;M.g=1;M.i=0;M.h.fill(1);}
// a step of it; what of a mantle went out in the step
function mantleStep(M,want,dt){const K=JET;let d=0;if(want&&!M.on){M.ask=K.ask;if(M.m>=K.full)M.n=0;}else M.ask=Math.max(0,M.ask-dt);M.on=want;const go=want||M.ask>0;
  if(!M.sq&&go&&M.m>=K.at[M.n>0?1:0]){M.sq=true;M.from=M.m;M.to=M.n>0?Math.max(K.lo,M.m-K.cut):K.lo;M.T=0;M.ask=0;M.n++;}
  if(M.sq){M.T+=dt;const m=M.from+(M.to-M.from)*Math.min(1,M.T/K.sq);d=M.m-m;M.m=m;if(M.T>=K.sq-1e-6)M.sq=false;}
  else if(M.m<1)M.m=Math.min(1,M.m+(go?K.fill:K.rest)*dt);
  M.i=(M.i+1)&15;M.h[M.i]=M.m;return d;}
function mantleAt(M,s){return M.h[(M.i-Math.min(15,Math.round(s/SIM_STEP)))&15];} // how full it was s ago
// a creature's pace in a chase: over a stroke its mean is 1, so it goes as far as it did
function jetPace(c,dt){const M=c.jt;if(M===null||!FX.jet)return 1;const g0=M.g,d=mantleStep(M,true,dt);M.g=Math.min(Math.max(g0,JET.aiTop),g0*Math.exp(-JET.glide*dt)+d*JET.ai);c.vel.multiplyScalar(M.g/g0);
  if(M.T===dt&&M.sq&&c.d6<40&&c.g.visible)jetWater(c,c.def.size,c.vel.length()*0.5);return M.g;}
function jetRest(c,dt){const M=c.jt;if(M.m<1||M.on||M.ask>0){mantleStep(M,false,dt);M.ask=0;}M.g+=(1-M.g)*Math.min(1,3*dt);} // out of the chase it fills and is still
// ---------- what it throws ----------
// A slug of water behind the body, going back: it slows, widens and is gone in a second. The snow, the blood and the silt in it go with it (physics.js updateDisturbers puts the last two in FLOW, whose
// places it shares: no more bodies for the drift to ask about than before)
const JETW=[];for(let i=0;i<JET.water.n;i++)JETW.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,a:0,age:9});let jetWi=0;
function jetWater(o,size,u){const K=JET.water,q=o.g.quaternion,fx=2*(q.x*q.z+q.w*q.y),fy=2*(q.y*q.z-q.w*q.x),fz=1-2*(q.x*q.x+q.y*q.y),w=JETW[jetWi];jetWi=(jetWi+1)%JETW.length;const b=size*0.9,v=Math.max(K.v,u*K.u);
  w.x=o.pos.x-fx*b;w.y=o.pos.y-fy*b;w.z=o.pos.z-fz*b;w.vx=-fx*v+o.vel.x*0.1;w.vy=-fy*v+o.vel.y*0.1;w.vz=-fz*v+o.vel.z*0.1;w.a=K.a*size;w.age=0;}
function jetFlow(dt,n){const K=JET.water;for(let k=0;k<JETW.length;k++){const w=JETW[(jetWi+JETW.length-1-k)%JETW.length];if(w.age>K.life)continue;w.age+=dt;const e=Math.exp(-K.drag*dt);w.vx*=e;w.vy*=e;w.vz*=e;w.x+=w.vx*dt;w.y+=w.vy*dt;w.z+=w.vz*dt;w.a+=K.grow*dt*0.5;
    if(k<2&&n<FLOW.length){const f=FLOW[n++],q=1-smooth(0.5,1,w.age/K.life);f.x=w.x;f.y=w.y;f.z=w.z;f.a=w.a;f.a4=w.a*4;f.ux=w.vx*q;f.uy=w.vy*q;f.uz=w.vz*q;}}return n;}
// ---------- the player's ----------
// bf its axis, th what the keys ask along it, k what slows it: the throw and the glide, in place of the swim (player.js updatePlayer). dir back with s, at the funnel's share
// after a throw it glides, the key held or not, till it is down to what its fins would keep (or, with nothing asked of it, to JET.slow); a brake ends it
function jetGlides(P,bf,pace,moving,brake){const M=P.jt,v=P.vel;if(!M.gl)return false;if(!M.sq&&(brake||v.x*bf.x+v.y*bf.y+v.z*bf.z<(moving?pace:JET.slow)))M.gl=false;return M.gl;}
function jetSwim(P,C,bf,th,k,rev,buoy,sub,dt){const M=P.jt,v=P.vel,d=mantleStep(M,!!P.sprint,dt),dir=th<0?-rev*JET.rev:1,u=v.x*bf.x+v.y*bf.y+v.z*bf.z,px=v.x-bf.x*u,py=v.y-bf.y*u,pz=v.z-bf.z*u,ka=Math.exp(-C.accel*JET.side*sub*dt);
  const p=C.jetJ*d*sub*(1-JET.share+JET.share*k)*dir,u1=u*Math.exp(-(th!==0?JET.glide:JET.still)*sub*dt)+p+(u>0?JET.carve*(1-ka)*Math.sqrt(px*px+py*py+pz*pz):0);
  v.x=px*ka+bf.x*u1;v.y=py*ka+bf.y*u1+buoy*C.accel*dt;v.z=pz*ka+bf.z*u1;M.back=M.back*Math.exp(-JET.camBack*dt)+Math.abs(p)*JET.cam;
  if(M.sq&&M.T===dt){P.jetT=0.5;M.gl=dir>0;jetWater(P,C.size,C.jetJ*(M.m-M.to+d));}else P.jetT=Math.max(0.1,P.jetT-dt);} // jetT: the squeeze's sound and its silt read it (audio.js, fx.js)
