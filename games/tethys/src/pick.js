// pick.js — new game's founder picker (v11.311; the person, 11 Dec 2026: "the biggest barrier to entry when starting playing. Better to have a
// selection of 3d animals to click from, with there being the new 3 on screen for you to click"). The founders (creatures_defs.js FOUNDER_OF: the
// arrow, the needle, the scuttle) stand in a row at the stage, alive — the bestiary's bodies, swimming and turning in the game's own light and water —
// each with its name and a line under it; a click on one (or its words) starts a new game as it. The species seen up close (menu.js founderList) are a
// row of names under them, smaller. To v11.310 all of them were a list of words (v11.75).
const pick={on:false,shot:null,B:[],hover:-1,cx:0,cy:0,cz:0,ux:0,uz:1,W:2,dist:8,t:0,fixed:false,wait:0,score:0};
// gap m between bodies; sway rad each body swings about its profile, at swayF Hz; face rad turned from the profile toward the camera (hface the hovered one's);
// margin the row's width over the view's; lift, drop the camera's rise and the aim's drop over the distance (the row above the middle, the words under it);
// the spot: rings m out from the stage, dirs directions for the centre and for the view, cell m the grid the plants are counted on, back m behind the row counted
const PICK={gap:0.9,sway:0.25,swayF:0.07,face:0.3,hface:1.0,margin:1.3,lift:0.16,drop:0.2,rings:[0,15,30,50,75,100,130,160],dirs:12,cell:2,back:8,lo:-40,hi:-7};
function pickFounder(r){return FOUNDER_OF[r.clade]===r.id||!!FOUNDER_ALSO[r.id];}
function pickSplit(){const L=founderList();return {main:L.filter(pickFounder),seen:L.filter(r=>!pickFounder(r))};}
function pickLine(r){const d=DEFS[r.id];return r.niche+(d&&d.legs?' · starts on the shore':FOUNDER_ALSO[r.id]?' · starts in the air':' · starts in the shallows')+(FOUNDER_ALSO[r.id]?' · '+derive(SPECS[r.id]).wingB.toFixed(1)+' m across':d?' · '+(2*d.size).toFixed(1)+' m':'');} // a walker starts on the strand (player.js startSpot, C.legs)
function pickEnter(){
  if(pick.on)pickClear();if(menu.home)homeClock(HOME_DAY);pick.on=true;menuEl.classList.add('picking');pick.shot=menu.shot;pick.hover=-1;pick.t=0;pick.fixed=false;pick.wait=0;
  const S=pickSplit(),B=pick.B;
  for(const r of S.main){const d=DEFS[r.id];let b;try{b=d.build();}catch(e){console.warn('pick: '+r.id+': '+e.message);continue;}
    b.owner={b:b,pos:b.g.position,grab:null,reach:0,shapesW:null};castOn(b.g);scene.add(b.g);
    B.push({r:r,b:b,d:d,R:Math.max(0.5,zooRadius(b.g)),floor:!!(r.floor||d.floor),ph:B.length*2.1,off:0,x:0,y:0,z:0,f:0,fly:FOUNDER_ALSO[r.id]?wingQ({k:0.35,amp:0.2,on:true}):undefined});}
  let W=-PICK.gap;for(const o of B)W+=2*o.R+PICK.gap;let x=-W/2;for(const o of B){x+=o.R;o.off=x;x+=o.R+PICK.gap;}pick.W=Math.max(W,2);pickFit();
  pick.cx=STAGE.x;pick.cz=STAGE.z;pick.ux=0;pick.uz=1;pickSpot();pickLayout();
  mfoundersEl.innerHTML='<div id="pkrow">'+B.map((o,i)=>'<div class="pk" id="pk'+i+'" data-id="'+escH(o.r.id)+'"><b>'+escH(o.r.name||o.r.id)+'</b><span>'+escH(pickLine(o.r))+'</span></div>').join('')+'</div>'+
    (S.seen.length?'<div id="pkseen"><span class="mdim">also seen</span>'+S.seen.map(r=>'<i data-id="'+escH(r.id)+'">'+escH(r.name||r.id)+'</i>').join('')+'</div>':'');
  pickPlace();}
// The spot: the stage is wherever the shallows nearest the origin are, often a stalk forest, whose stalks stood between the camera and the row.
// So the row stands where the fewest plants do: round the stage, every centre on the rings and every way to look at it, the pooled plants over
// knee height counted on a grid by their height, in the corridor from the camera to the row and a little behind it (half weight), and the ground
// rising into the view counted too. Only cells already loaded are judged; it looks again while the cells round it stream in.
let PICK_G=null;
function pickGrid(){const L=PICK.rings[PICK.rings.length-1]+40,c=PICK.cell,n=Math.ceil(2*L/c),G=PICK_G&&PICK_G.n===n?PICK_G:(PICK_G={n:n,L:L,a:new Float32Array(n*n)});G.a.fill(0);
  const x0=STAGE.x-L,z0=STAGE.z-L,ox=ORIGIN.x,oz=ORIGIN.z;
  for(const P of POOLS.values()){const top=P.f&&P.f.top||0;if(!P.n)continue;const M=P.im.instanceMatrix.array,R0=P.R0||0;
    for(let k=0;k<P.n;k++){const i=Math.floor((M[k*16+12]+ox-x0)/c),j=Math.floor((M[k*16+14]+oz-z0)/c);if(i<0||j<0||i>=n||j>=n)continue;
      const sy=len3(M[k*16+4],M[k*16+5],M[k*16+6]),h=top*sy,rr=R0*sy;if(h<=0.6&&rr<0.8)continue;const w=Math.max(Math.min(h,6),Math.min(rr,3)),q=Math.min(3,Math.floor(h*0.25/c)); // low but wide (a table, a cup) counted by its reach // a tall stalk leans in the swell: counted over a disc a quarter of its height across
      for(let dj=-q;dj<=q;dj++)for(let di=-q;di<=q;di++){const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<n&&b<n&&di*di+dj*dj<=q*q+1)G.a[b*n+a]+=w;}}}
  for(const ch of chunks.values())for(const m of ch.flora){const M=m.instanceMatrix.array; // a cell's own meshes (the buttons, the rafts, a few more): no height to hand, each counted as 2 m
    for(let k=0;k<m.count;k++){const i=Math.floor((M[k*16+12]+ch.ox-x0)/c),j=Math.floor((M[k*16+14]+ch.oz-z0)/c);if(i>=0&&j>=0&&i<n&&j<n)G.a[j*n+i]+=2;}}
  return G;}
function pickSpot(){const G=pickGrid(),c=PICK.cell,x0=STAGE.x-G.L,z0=STAGE.z-G.L,D=pick.dist,hw=pick.W/2+1.5;let best=null,bs=1e18;
  const at=(x,z)=>{const i=Math.floor((x-x0)/c),j=Math.floor((z-z0)/c);return i<0||j<0||i>=G.n||j>=G.n?-1:G.a[j*G.n+i];};
  for(const r of PICK.rings)for(let a=0;a<(r?PICK.dirs:1);a++){const ang=a/PICK.dirs*TAU,cx=STAGE.x+Math.cos(ang)*r,cz=STAGE.z+Math.sin(ang)*r,g=sampleH(cx,cz);
    if(g<PICK.lo||g>PICK.hi||!chunks.has(ckey(cellOf(cx),cellOf(cz))))continue;
    for(let q=0;q<PICK.dirs;q++){const b=q/PICK.dirs*TAU+0.3,ux=Math.cos(b),uz=Math.sin(b),vx=uz,vz=-ux,camX=cx+ux*D,camZ=cz+uz*D;
      if(!chunks.has(ckey(cellOf(camX),cellOf(camZ))))continue;let sc=r*0.04,ok=true;
      for(let s=-PICK.back;s<=D+1&&ok;s+=c)for(let w=-hw;w<=hw;w+=c){const v=at(cx+ux*s+vx*w,cz+uz*s+vz*w);if(v<0){ok=false;break;}sc+=v*(s<0?0.5:s>D*0.45?1.6:1);} // behind the row half, near the camera more (it hides more)
      if(!ok)continue;for(let s=1;s<=D;s+=1.5){const h=sampleH(cx+ux*s,cz+uz*s)-g;if(h>0.6)sc+=(h-0.6)*20;} // a rise between the camera and the row
      let lo=g,hi=g;for(let w=-hw;w<=hw;w+=1.5)for(const s of [-3,0,D*0.5]){const h=sampleH(cx+ux*s+vx*w,cz+uz*s+vz*w);if(h<lo)lo=h;if(h>hi)hi=h;}sc+=Math.max(0,hi-lo-0.8)*12; // a slope: the row and the ground before and behind it level
      if(sc<bs){bs=sc;best=[cx,cz,ux,uz];}}}
  if(best){pick.cx=best[0];pick.cz=best[1];pick.ux=best[2];pick.uz=best[3];pick.score=bs;}
  player.pos.set(pick.cx,sampleH(pick.cx,pick.cz)+4,pick.cz);} // the cells stream round player.pos
function pickLayout(){const vx=pick.uz,vz=-pick.ux;let ys=0; // v: the screen's right (the camera looks along −u)
  for(const o of pick.B){o.x=pick.cx+vx*o.off;o.z=pick.cz+vz*o.off;const g=sampleH(o.x,o.z);
    o.y=o.floor?g+o.d.size*0.35:clamp(g+2.2+o.d.size*0.5,g+1.5,TIDE-2-o.d.size*0.4);o.b.g.position.set(o.x,o.y,o.z);ys+=o.y;}
  pick.cy=pick.B.length?ys/pick.B.length:dispY;}
function pickFit(){const a=camera.aspect||16/9,v=(camera.fov||60)*Math.PI/360,h=Math.atan(Math.tan(v)*a); // the distance that fits the row's width, and its height
  pick.dist=Math.max(4,(pick.W*PICK.margin/2)/Math.tan(h),2.4/Math.tan(v));}
function pickClear(){for(const o of pick.B){scene.remove(o.b.g);o.b.g.traverse(q=>{if(q.geometry)q.geometry.dispose();});}pick.B.length=0;pick.hover=-1;}
function pickLeave(starting){ // back to the main page (the camera as it was), or into a game (the fade's cover: nothing to put back)
  if(!pick.on)return;pick.on=false;menuEl.classList.remove('picking');pickClear();mfoundersEl.innerHTML='';if(!starting&&pick.shot){if(menu.home)homeClock(menu.home.h);menuCam(pick.shot);}}
const _pkV=V3(0,0,0);
function pickScreen(o){_pkV.set(o.x,o.y,o.z).project(camera);const k=1/(pick.dist*Math.tan((camera.fov||60)*Math.PI/360));
  return {x:(_pkV.x+1)/2*innerWidth,y:(1-_pkV.y)/2*innerHeight,r:o.R*k*innerHeight/2};} // a body's centre on the screen and its reach in px
function pickPlace(){for(let i=0;i<pick.B.length;i++){const o=pick.B[i],s=pickScreen(o),el=document.getElementById('pk'+i);if(!el||!el.style)continue;
  el.style.left=s.x.toFixed(0)+'px';el.style.top=(s.y+Math.max(s.r*0.5,30)).toFixed(0)+'px';if(el.classList)el.classList.toggle('on',i===pick.hover);}}
function pickAt(px,py){let best=-1,bd=1e9;for(let i=0;i<pick.B.length;i++){const s=pickScreen(pick.B[i]),d=Math.hypot(px-s.x,py-s.y)/Math.max(s.r,20);if(d<1.15&&d<bd){bd=d;best=i;}}return best;}
function pickStart(id){const C=founderClade(id);if(C)menuGo(()=>{pickLeave(true);startNew(C);});}
function updatePick(dt){
  if(!pick.on||mode!=='menu')return;pick.t+=dt||0;
  if(!pick.fixed&&(pick.wait-=dt||0)<=0){pick.wait=HOLD.on?0:0.5;const done=cellsPending()===0||pick.t>8;pickSpot();pickLayout();if(done)pick.fixed=true;} // the cells round it streaming: look again
  const vx=pick.uz,vz=-pick.ux,ux=pick.ux,uz=pick.uz;
  for(let i=0;i<pick.B.length;i++){const o=pick.B[i],b=o.b,hov=i===pick.hover,want=hov?PICK.hface:PICK.face+PICK.sway*Math.sin(TAU*PICK.swayF*pick.t+o.ph);
    o.f+=(want-o.f)*Math.min(1,(dt||0)*3);const fx=vx*Math.cos(o.f)+ux*Math.sin(o.f),fz=vz*Math.cos(o.f)+uz*Math.sin(o.f); // facing: the profile (the screen's right) turned toward the camera
    b.g.rotation.set(0,Math.atan2(fx,fz),0);if(o.fly){o.fly.k+=((hov?0:0.35)-o.fly.k)*Math.min(1,(dt||0)*4);o.fly.ph=pick.t*(hov?4:2.5);b.frame.rotation.z=-0.9;} /* v11.371: the flyer, rowing with its wings half in, open under the mouse; banked to show its pale belly: level it is a line, and its back is the water's own colour */ b.anim(t,hov?1.1:0.35,{fly:o.fly});b.g.updateMatrix();worldShapes(b.owner);stepRigs(b.owner,null,dt);}
  const D=pick.dist,x=pick.cx+ux*D,z=pick.cz+uz*D,y=clamp(pick.cy+D*PICK.lift,sampleH(x,z)+1.2,TIDE-1.0);
  camera.position.set(x,y,z);camera.lookAt(pick.cx,pick.cy-D*PICK.drop,pick.cz);camera.updateMatrixWorld();pickPlace();}
addEventListener('mousemove',e=>{if(!pick.on||mode!=='menu')return;const h=pickAt(e.clientX,e.clientY);if(h!==pick.hover){pick.hover=h;if(document.body&&document.body.style)document.body.style.cursor=h>=0?'pointer':'';}});
addEventListener('click',e=>{if(!pick.on||mode!=='menu'||menu.busy)return;const t=/** @type {Element|null} */(e.target);if(t&&t.closest&&t.closest('.mi,[data-id]'))return; // the words have their own (menu.js)
  const h=pickAt(e.clientX,e.clientY);if(h>=0){if(document.body&&document.body.style)document.body.style.cursor='';pickStart(pick.B[h].r.id);}});
addEventListener('resize',()=>{if(pick.on){pickFit();pickSpot();pickLayout();pickPlace();}});
