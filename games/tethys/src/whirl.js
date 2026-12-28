// ---------- whirlpools (v11.385, WATER.md Part 7) ----------
// The person, 23 Dec 2026: "a whirlpool/storms/waves overhaul"; 24 Dec, on whether one may kill: "Absolutely if it's believable. but if that lands weird- like by killing you with an invisible hitbox- then
// no. just let it pull you down." So the whirlpool itself hurts nothing: it is water, and it moves what is in it. What hurts is rock, struck at the speed it throws a body (whirlKnock).
// Where: the tide's stream goes over a rise in the floor and drops into deep water behind it, and the jet's edge rolls up: Corryvreckan's stands downstream of a pinnacle, Naruto's and Moskstraumen's beside a
// strait's jet. So a site is found, never placed: a cell of WHL.cell m, its floor read at 16 points, the deepest step down from a sill along the stream (world.js TIDE_A) for each way the tide runs. It
// spins up as the tide runs, turns over at slack water, and stands on the other side of its sill on the ebb. The world's stream is half a metre a second and a real one's four or five: a pass
// quickens it many times over, and the world has no such field, so the vortex's own speed is WHL.v by the drop, and no more than leaves the throat WHL.dip of the way down.
// The water: one velocity field for everything in it (whirlAt, added by chunks.js currentAt). Round, at V·√2·q/√(1+q⁴), q the radius over the core's (Vatistas' vortex, n 2: a core that turns whole, 1/r
// outside); in toward the middle at the top; down in the core; and out along the floor, where what went down has to go. So a swimmer leaves it across the spin, or rides it down and is let go at the bottom.
// The dip of the face is that spin's own pressure, V²/g·atan(1/q²): 9 to 17 m for 7.5 to 10.5 m/s. So the funnel seen is the pull felt.
const WHL={cell:600,deep:[24,85],sill:[60,220],drop:3,v:[7.5,10.5],rc:[7,11],out:9,live:900,far:1100,over:60,ease:8,dip:0.42,in:0.21,down:0.55,off:0.55,reach:62,on:[0.3,0.62],hit:4.2,cut:6,rock:0.35,cd:1.3,least:16};
// the one running near the eye: x, z; rc the core's radius; V its speed at full; sg which way round; k 0..1 how far spun up; d the water's depth under it; own: called up by hand (main.js cloud), and until when; w the tide it stands on; go: another is nearer, so it spins down
const WHIRL={on:false,x:0,z:0,rc:9,V:7,sg:1,k:0,d:40,own:false,ph:0,id:'',w:0,go:false};
const WHL_U={uWhl:{value:new THREE.Vector4(0,0,1,0)},uWhT:{value:new THREE.Vector4()}}; // the surface's: x, z, the core's radius (its sign: which way round), V²/g now (0: none); the arms' angle, the strength, which way round
/** @type {Map<number,any>} */
const WHL_CELLS=new Map();
// a cell's site for the tide running the way `w` (1 the flood, along TIDE_A; −1 the ebb), or null: the same for everyone, always (the floor's own shape and a hash). Asked every step, so kept by a number, not by its name: a string made each time is garbage
function whirlSite(i,j,w){const key=((i+2048)*4096+j+2048)*2+(w>0?1:0);let q=WHL_CELLS.get(key);if(q!==undefined)return q;q=null;const id=i+','+j+','+w,n=4,s=WHL.cell/n,ax=Math.cos(TIDE_A)*w,az=Math.sin(TIDE_A)*w;let best=WHL.drop;
  for(let v=0;v<n;v++)for(let u=0;u<n;u++){const x=(i*n+u+0.5)*s,z=(j*n+v+0.5)*s,d=-sampleH(x,z);if(d<WHL.deep[0]||d>WHL.deep[1])continue;
    let m=0;for(let r=WHL.sill[0];r<=WHL.sill[1];r+=40){const h=-sampleH(x-ax*r,z-az*r);if(h<1.5){m=0;break;}if(m===0||h<m)m=h;}
    if(m<=0||d/m<=best)continue;let ok=true;for(let a=0;a<6&&ok;a++)if(-sampleH(x+Math.cos(a*TAU/6)*26,z+Math.sin(a*TAU/6)*26)<WHL.least)ok=false;if(!ok)continue; // room for the funnel
    best=d/m;const r=mulberry(hashStr('whirl:'+id));q={x:x,z:z,d:d,V:Math.min(lerp(WHL.v[0],WHL.v[1],clamp((best-WHL.drop)/6,0,1)),Math.sqrt(WHL.dip*d*GRAV/1.571)),rc:lerp(WHL.rc[0],WHL.rc[1],r()),sg:r()<0.5?-1:1,id:id,w:w,drop:best};}
  if(WHL_CELLS.size>900)WHL_CELLS.clear();WHL_CELLS.set(key,q);return q;}
function whirlRun(){return smooth(WHL.on[0],WHL.on[1],Math.abs(tideRate(clockH)));} // how far the tide has spun them up: nothing at slack water
// Which one runs (v11.402): the nearest for this tide. One cell a step, round and round the nine about the eye (the first look at a cell reads its floor); at the end of each round the nearest within WHL.live is what should be running.
// When that is another, and nearer than the one running by more than WHL.over, the one running spins down over its usual ease and the next starts from nothing; turned back to before then, it spins up again. None is let go with
// you in its water: the sites are 150 m apart or more, so within WHL.out cores (99 m) of one no other is nearer by over 48 m. To v11.401 the first one the round met was kept to WHL.far: at two spots in three near a whirlpool
// another ran, half a kilometre off, and the near one stood still. The nine cells reach 600 m at the least: one farther than that may not be the nearest, but the roar ends at 420.
let whlScan=0,whlBest=null; // the round: which of the nine is next, and the nearest so far
function whirlSet(q){WHIRL.x=q.x;WHIRL.z=q.z;WHIRL.rc=q.rc;WHIRL.V=q.V;WHIRL.sg=q.sg;WHIRL.d=q.d;WHIRL.id=q.id;WHIRL.w=q.w||0;WHIRL.k=0;WHIRL.go=false;WHIRL.on=true;WHIRL.own=!!q.own;}
function whirlOff(){WHIRL.on=WHIRL.own=WHIRL.go=false;WHIRL.k=0;WHIRL.id='';WHL_U.uWhl.value.w=0;whlScan=0;whlBest=null;} // and the round from its start: a new game's first is not the menu's frames' to say
function updateWhirl(dt,x,z){const W=WHIRL,w=tideRate(clockH)>=0?1:-1,run=whirlRun();let D=W.on?hyp2(W.x-x,W.z-z):0;
  if(!W.own&&D>WHL.far*2){whirlOff();D=0;} // not swum: a cut to another place (a new game, the menu's view, tp)
  if(!W.own&&run>0){const c=whlScan,q=whirlSite(Math.floor(x/WHL.cell)+c%3-1,Math.floor(z/WHL.cell)+Math.floor(c/3)-1,w);if(q&&hyp2(q.x-x,q.z-z)<(whlBest?hyp2(whlBest.x-x,whlBest.z-z):WHL.live))whlBest=q;
    whlScan=(c+1)%9;if(whlScan===0){const b=whlBest;whlBest=null;if(W.on)W.go=!!b&&b.id!==W.id&&D-hyp2(b.x-x,b.z-z)>WHL.over;else if(b)whirlSet(b);}}
  if(!W.on)return;
  const to=W.own?1:(D<WHL.far&&W.w===w&&!W.go?run:0);W.k+=clamp(to-W.k,-dt/WHL.ease,dt/WHL.ease);if(W.k<=0&&to<=0){whirlOff();return;}
  W.ph=(W.ph+dt*W.V*W.k/W.rc*0.55*W.sg)%(TAU*50);const v=W.V*W.k;WHL_U.uWhl.value.set(W.x,W.z,W.rc*W.sg,v*v/GRAV);WHL_U.uWhT.value.set(W.ph,W.k,W.sg,0);}
function whirlFade(q){return 1-smooth(0.62*WHL.out,WHL.out,q);}
// the water's velocity in it at a point, added to `out` (chunks.js currentAt: the player, the animals, the snow, the silt, the sound)
function whirlAt(x,y,z,fl,out){const W=WHIRL,dx=x-W.x,dz=z-W.z,r=Math.sqrt(dx*dx+dz*dz),q=r/W.rc;if(q>=WHL.out)return out;
  const b=Math.min(TIDE-fl,WHL.reach),dp=TIDE-y;if(dp>b+6)return out;
  const h=clamp(dp/Math.max(b,1),0,1),v=W.V*W.k*1.41421*q/Math.sqrt(1+q*q*q*q)*whirlFade(q)*(1-0.35*h),e=1/Math.max(r,0.5);
  const u=-WHL.in*W.V*W.k*Math.min(q,1)*whirlFade(q)/Math.max(1,0.45*q)*(1-smooth(0.45,0.8,h))+WHL.off*W.V*W.k*Math.min(q*1.6,1)/Math.max(1,q*q*0.4)*whirlFade(q)*smooth(0.78,0.97,h); // in at the top, out along the floor
  out.x+=(-dz*v*W.sg+dx*u)*e;out.z+=(dx*v*W.sg+dz*u)*e;out.y-=WHL.down*W.V*W.k*Math.exp(-q*q*0.8)*(1-smooth(0.86,1,h))*smooth(-1,2,dp);return out;}
function whirlDip(x,z){const W=WHIRL,dx=x-W.x,dz=z-W.z,q2=(dx*dx+dz*dz)/(W.rc*W.rc);if(q2>=WHL.out*WHL.out)return 0;const v=W.V*W.k;return v*v/GRAV*Math.atan2(1,q2)*whirlFade(Math.sqrt(q2));} // how far the face stands under the sea's (world.js waveH)
// The rock (player.js, after the contacts): what stopped the body, as a speed: the way it was going, its own and the water's, less the way it went. Only in the whirlpool's water and only the first of a contact. Under
// WHL.hit a bump; over it a blow, that dazes; over WHL.cut on rock (sand only stops you) a wound that bleeds as a bite's does (combat.js openWound). A shut shell takes it.
function whirlLaid(x,z){const dx=x-WHIRL.x,dz=z-WHIRL.z,r=WHIRL.rc*4.5;return WHIRL.k>0.25&&dx*dx+dz*dz<r*r;} // the weed lies flat there (WHL_LEAN), so its standing stems stop nothing (physics.js solidPush): nothing struck that is not seen
const WHLV=new THREE.Vector3();
function whirlKnock(P,ix,iy,iz,dt){P.whlCD=Math.max(0,(P.whlCD||0)-dt);const W=WHIRL,dx=P.pos.x-ix,dy=P.pos.y-iy,dz=P.pos.z-iz,r=Math.hypot(ix-W.x,iz-W.z);if(r>W.rc*5||P.dead)return 0;
  const v=Math.min(Math.sqrt(dx*dx+dy*dy+dz*dz)/Math.max(dt,1e-3),W.V*W.k*1.25+P.vel.length());if(v<WHL.hit||P.whlCD>0)return 0;P.whlCD=WHL.cd;
  if(P.hitFl&&!P.hitRk&&!P.grounded){P.whlCD=0;return 0;} // weed gives
  const s=sample(P.pos.x,P.pos.z),rock=!!P.hitRk||fixF(s.f,0)>WHL.rock;fxSilt(P.pos.x,P.pos.y-0.6,P.pos.z,rock?10:26,1.6);thump(clamp(v/14,0.25,0.7),rock?120:70,rock?42:34,null,0.9,0.12);
  if(P.withdrawn||P.shut||!rock)return v;hurtPlayer(0,null);P.stungT=Math.max(P.stungT||0,clamp(v/9,0.4,1.1));
  if(v>WHL.cut&&P.shapesW&&P.shapesW.length&&!crvSafe()){const l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;WHLV.set(P.pos.x-dx/l*trunkR(P),P.pos.y-dy/l*trunkR(P),P.pos.z-dz/l*trunkR(P));openWound(P,null,0,trunkR(P)*0.42*Math.min(v/8,1.4),WHLV,1);}
  return v;}
// ---------- its look ----------
// The face (atmosphere.js SURF_MAT): the mesh goes down with the dip, faded where its vertices stand too far apart to hold it. The foam: the arms, a noise on the plane turned by the log of the radius, so it is drawn
// out along a spiral with no seam anywhere; the torn ring at the core's edge; a dark throat with streaks going down it.
const WHL_V='uniform vec4 uWhl;\n#define uWhlS sign(uWhl.z)\n#define uWhlR abs(uWhl.z)\nfloat whlDip(vec2 p,float sp){vec2 d=p-uWhl.xy;float q2=dot(d,d)/(uWhlR*uWhlR);if(uWhl.w<=0.0||q2>='+(WHL.out*WHL.out).toFixed(1)+')return 0.0;return uWhl.w*atan(1.0,q2)*(1.0-smoothstep('+(0.62*WHL.out).toFixed(2)+','+WHL.out.toFixed(2)+',sqrt(q2)))*(1.0-smoothstep(uWhlR*0.7,uWhlR*1.6,sp));}\n';
// what is rooted in it lies over along the way the water goes, a little inward (scene.js swayMaterial): by the speed there, flat at 7 m/s; in the core too, where the water goes down on it
const WHL_LEAN='vec3 whlLean(vec2 b,vec3 gd,float hw,float ph){vec2 d=b-uWhl.xy;float r=max(length(d),0.5),q=r/uWhlR;if(q>'+WHL.out.toFixed(1)+')return vec3(0.0);float v=sqrt(uWhl.w*19.6)*max(q,0.9)/sqrt(1.0+q*q*q*q)*(1.0-smoothstep('+(0.62*WHL.out).toFixed(2)+','+WHL.out.toFixed(2)+',q));'+
  'float a=1.42*smoothstep(0.4,7.0,v)*(1.0+0.05*sin(ph*4.0));vec2 e=vec2(-d.y,d.x)/r*uWhlS-0.35*d/r;return vec3(e.x,0.0,e.y)*(hw*sin(a)/1.06)-gd*(hw*(1.0-cos(a)));}\n';
const WHL_F='uniform vec4 uWhl;uniform vec4 uWhT;\nvec2 whlTurn(vec2 d,float a){float c=cos(a),s=sin(a);return vec2(c*d.x+s*d.y,c*d.y-s*d.x);}\n'+
  'float whlFoam(vec2 p){vec2 d=p-uWhl.xy;float q=length(d)/abs(uWhl.z);if(uWhl.w<=0.0||q>'+(WHL.out*0.8).toFixed(1)+')return 0.0;float lq=log(max(q,0.12)),a=uWhT.x-uWhT.z*2.6*lq;vec2 e=whlTurn(d,a),g=whlTurn(d,uWhT.x*1.7-uWhT.z*3.4*lq);'+
  'float n1=gn(e*0.30+4.0),n2=gn(g*0.95+9.0),n3=gr(e*0.62),n=0.45*n1+0.30*n2+0.25*n3,an=atan(e.y,e.x);'+
  'float arm=0.5+0.5*sin(3.0*an+1.6*(n1-0.5)),c=0.30*exp(-(q-1.15)*(q-1.15)*2.2)+0.40*smoothstep(0.35,1.0,arm)*exp(-0.26*q)*smoothstep(0.5,1.5,q)+0.10*exp(-0.5*q)+0.24*(1.0-smoothstep(0.2,1.0,q));'+
  'return clamp(smoothstep(0.80-c,1.10-c,n)*(0.25+0.95*c),0.0,1.0)*smoothstep(0.05,0.6,uWhT.y)*(1.0-smoothstep('+(WHL.out*0.5).toFixed(1)+','+(WHL.out*0.8).toFixed(1)+',q));}\n'+
  'float whlDark(vec2 p){vec2 d=p-uWhl.xy;float q2=dot(d,d)/(uWhl.z*uWhl.z);return uWhl.w<=0.0?0.0:0.92*uWhT.y*exp(-q2*0.8);}\n';
// The air it takes down, under it: a rope of bubbles from the funnel's foot, winding down and drawn thin, paling as they rise out of it. Points moved wholly in the vertex shader (nothing uploaded): each a place in the fall
// and a radius, wound round by the core's own rate. Lit as the snow is (atmosphere.js ptsLit). Hidden while there is none.
const WHL_P={value:new THREE.Vector4()},WHL_O={value:new THREE.Vector4()};
function whirlLook(){const n=Q.tier==='low'?700:1800,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3),s=new Float32Array(n*2),r=mulberry(hashStr('whirl:air'));
  for(let i=0;i<n;i++){const core=i%5<2;p[i*3]=r();p[i*3+1]=core?0.10*Math.sqrt(r()):0.12+0.95*Math.pow(r(),1.4);p[i*3+2]=r()*TAU;const j=0.85+0.3*r();c[i*3]=0.86*j;c[i*3+1]=0.95*j;c[i*3+2]=0.98*j;s[i*2]=core?0.9+1.3*r():0.5+1.1*r()*r();s[i*2+1]=core?0.75:0.55;}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('aSz',new THREE.BufferAttribute(s,2));
  const m=new THREE.PointsMaterial({color:0xcfe6ee,size:0.24,transparent:true,opacity:0.8,depthWrite:false,vertexColors:true});
  m.onBeforeCompile=function(sh){const k=ptsLit(sh,30,0.6,2.5,false);if(k!==5)console.warn('whirl: points chunks not as expected ('+k+' of 5)');sh.uniforms.uWhP=WHL_P;sh.uniforms.uWhO=WHL_O;
    sh.vertexShader=('uniform vec4 uWhP;uniform vec4 uWhO;\n'+sh.vertexShader).replace('#include <begin_vertex>','vec3 transformed;float whA;{float u=fract(position.x+uWhP.x),rr=position.y,w=0.25+0.75*(1.0-u);float R=uWhO.w*rr*mix(1.0,0.38,sqrt(u))*(1.0+0.5*u*u);'+
      'float an=position.z+uWhP.y*(rr<0.115?1.0:0.115/(rr*0.35+0.075))+u*9.0*uWhP.w;float sw=u*uWhP.z*0.045;transformed=uWhO.xyz+vec3(cos(an)*R+sw*sin(u*5.0+uWhP.y*0.21),-u*uWhP.z,sin(an)*R+sw*cos(u*4.0+uWhP.y*0.17));whA=smoothstep(0.0,0.05,u)*(1.0-u)*(0.4+0.6*w);}')
      .replace('vA=aSz.y*','vA=whA*aSz.y*');};
  m.customProgramCacheKey=function(){return 'whirlpts';};
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;scene.add(o);return o;}
function whirlShow(o,dt){const W=WHIRL;o.visible=W.on&&W.k>0.15;if(!o.visible)return;const v=W.V*W.k,dip=v*v/GRAV*1.45,L=Math.min(W.d+TIDE,WHL.reach)-dip-1,P=WHL_P.value;o.material.color.copy(pm.color);o.material.opacity=0.85*W.k;
  P.x=(P.x+dt*WHL.down*v/Math.max(L,6))%1;P.y=(P.y+dt*W.sg*v/W.rc*1.5)%(TAU*400);P.z=Math.max(L,4);P.w=W.sg;WHL_O.value.set(W.x-ORIGIN.x,TIDE-dip,W.z-ORIGIN.z,W.rc);o.position.set(ORIGIN.x,0,ORIGIN.z);}
